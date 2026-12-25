# Used in Kubernetes, where there is no local folder to mount. Compose mounts ./db instead.
FROM pgvector/pgvector:pg17
COPY . /db
USER postgres
ENTRYPOINT ["bash", "/db/migrate.sh"]
