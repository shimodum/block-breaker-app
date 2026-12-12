import logging

import pymysql
from fastapi import FastAPI, HTTPException

from app.rankings import get_rankings
from app.schemas import RankingResponse

app = FastAPI(title="Block Breaker API")
logger = logging.getLogger(__name__)


@app.get("/")
def root():
    return {"message": "Block Breaker API"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/rankings", response_model=RankingResponse)
def rankings():
    try:
        rows = get_rankings()
    except pymysql.MySQLError:
        logger.error("Failed to retrieve rankings from database.")

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve rankings."
        )

    items = []

    for row in rows:
        items.append({
            "rank": row["rank"],
            "name": row["name"],
            "score": row["best_score"]
        })

    return {"rankings": items}
