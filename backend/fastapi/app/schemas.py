from pydantic import BaseModel


class RankingItem(BaseModel):
    rank: int
    name: str
    score: int


class RankingResponse(BaseModel):
    rankings: list[RankingItem]
