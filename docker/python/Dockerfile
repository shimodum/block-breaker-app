FROM python:3.13-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

COPY backend/fastapi/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt
