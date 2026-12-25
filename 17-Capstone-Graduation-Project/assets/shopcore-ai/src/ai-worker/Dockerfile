# Two stages: the first one installs packages, the second one only receives the result.
FROM python:3.12-slim AS build
WORKDIR /build
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM python:3.12-slim
COPY --from=build /install /usr/local
WORKDIR /app
COPY worker/ worker/
COPY data/ data/
# The classifier is trained while the image is built. If it is not good enough, the build stops here.
RUN python -m worker.train_intents
RUN useradd --uid 10001 --no-create-home app
USER 10001
ENV PYTHONUNBUFFERED=1
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s \
  CMD ["python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8000/health', timeout=2)"]
CMD ["uvicorn", "worker.main:app", "--host", "0.0.0.0", "--port", "8000"]
