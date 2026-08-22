FROM python:3.13-slim

WORKDIR /app

COPY server.py /app/server.py
COPY public /app/public
COPY data /app/data

ENV PYTHONUNBUFFERED=1

CMD ["python", "server.py"]
