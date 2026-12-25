using Microsoft.EntityFrameworkCore;
using ShopCore.Application;
using ShopCore.Infrastructure.Ai;

namespace ShopCore.Infrastructure.Data;

public sealed class Knowledge(TenantDb tenantDb, AiWorkerClient worker, TimeProvider clock) : IKnowledge
{
    private const int CandidatesPerSearch = 20;
    private sealed record Candidate(Guid ChunkId, Guid DocumentId, string Title, string Heading, string Content, double Rrf);
    private sealed record DocumentLine(Guid Id, string Title, string Status, string? Error, int Chunks, DateTimeOffset CreatedAt);

    public async Task<IReadOnlyList<Passage>> SearchAsync(Caller caller, string query, int top, CancellationToken ct)
    {
        var vector = await worker.EmbedAsync(query, ct);
        var candidates = await tenantDb.RunAsync(caller.TenantId, async db =>
        {
            // Row security filters after the index scan, so ask HNSW to keep looking until it has enough rows of this tenant.
            await db.Database.ExecuteSqlAsync($"SET LOCAL hnsw.iterative_scan = 'strict_order'", ct);
            // Two searches, one list. Meaning finds "رجّع" for "إرجاع"; words find exact codes and names.
            // RRF adds 1/(60+rank), so a passage that is good in both lists wins without comparing unlike scores.
            return await db.Database.SqlQuery<Candidate>($"""
                WITH q AS (
                    SELECT {vector}::vector AS embedding,
                           replace(plainto_tsquery('simple', normalize_text({query}))::text, '&', '|')::tsquery AS words
                ), by_meaning AS (
                    SELECT c.id, row_number() OVER (ORDER BY c.embedding <=> q.embedding) AS rank
                    FROM chunks c, q ORDER BY c.embedding <=> q.embedding LIMIT {CandidatesPerSearch}
                ), by_words AS (
                    SELECT c.id, row_number() OVER (ORDER BY ts_rank_cd(c.tsv, q.words) DESC) AS rank
                    FROM chunks c, q WHERE c.tsv @@ q.words
                    ORDER BY ts_rank_cd(c.tsv, q.words) DESC LIMIT {CandidatesPerSearch}
                ), fused AS (
                    SELECT id, sum(1.0 / (60 + rank)) AS rrf
                    FROM (SELECT * FROM by_meaning UNION ALL SELECT * FROM by_words) both_lists GROUP BY id
                )
                SELECT c.id AS chunk_id, c.document_id, d.title, c.heading, c.content, f.rrf::float8 AS rrf
                FROM fused f JOIN chunks c ON c.id = f.id
                JOIN documents d ON d.id = c.document_id
                ORDER BY f.rrf DESC LIMIT {CandidatesPerSearch}
                """).ToListAsync(ct);
        }, ct);
        if (candidates.Count == 0) return [];

        // The database is fast but rough. The reranker reads each candidate next to the question.
        var scores = await worker.RerankAsync(query, [.. candidates.Select(c => $"{c.Title}\n{c.Heading}\n{c.Content}")], ct);
        return [.. candidates.Zip(scores, (c, score) => new Passage(c.ChunkId, c.DocumentId, c.Title, c.Heading, c.Content, score))
            .OrderByDescending(p => p.Score).Take(top)];
    }

    public async Task<DocumentView> AddAsync(Caller caller, string title, string body, CancellationToken ct)
    {
        if (!caller.IsAdmin) throw AppException.Forbidden();
        if (string.IsNullOrWhiteSpace(title) || title.Length > 200 || body is null || body.Trim().Length is < 20 or > 200_000)
            throw new AppException(400, "bad_document", "العنوان مطلوب، والنص من 20 إلى 200,000 حرف.");
        var row = new DocumentRow { Id = Guid.CreateVersion7(), TenantId = caller.TenantId, Title = title.Trim(), Body = body.Trim(), CreatedAt = clock.GetUtcNow() };
        await tenantDb.RunAsync(caller.TenantId, async db =>
        {
            db.Documents.Add(row);
            await db.SaveChangesAsync(ct);
            await db.AddEventAsync(caller.TenantId, "document.uploaded", new { documentId = row.Id }, ct);
            await db.AuditAsync(caller.TenantId, caller.UserId, "document.added", $"document:{row.Id}", new { row.Title }, ct);
        }, ct);
        return new DocumentView(row.Id, row.Title, row.Status, null, 0, row.CreatedAt);
    }

    public Task<IReadOnlyList<DocumentView>> ListAsync(Caller caller, CancellationToken ct)
    {
        if (!caller.IsStaff) throw AppException.Forbidden();
        return tenantDb.RunAsync<IReadOnlyList<DocumentView>>(caller.TenantId, async db =>
            [.. (await db.Database.SqlQuery<DocumentLine>($"""
                SELECT d.id, d.title, d.status, d.error, d.created_at,
                       (SELECT count(*)::int FROM chunks c WHERE c.document_id = d.id) AS chunks
                FROM documents d ORDER BY d.created_at DESC, d.title LIMIT 200
                """).ToListAsync(ct)).Select(d => new DocumentView(d.Id, d.Title, d.Status, d.Error, d.Chunks, d.CreatedAt))], ct);
    }

    public Task DeleteAsync(Caller caller, Guid id, CancellationToken ct)
    {
        if (!caller.IsAdmin) throw AppException.Forbidden();
        return tenantDb.RunAsync(caller.TenantId, async db =>
        {
            if (await db.Documents.Where(d => d.Id == id).ExecuteDeleteAsync(ct) == 0) throw AppException.NotFound("المستند");
            await db.AuditAsync(caller.TenantId, caller.UserId, "document.deleted", $"document:{id}", new { }, ct);
        }, ct);
    }
}
