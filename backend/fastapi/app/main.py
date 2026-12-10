from fastapi import FastAPI

app = FastAPI(title="Block Breaker API")


@app.get("/")
def root():
    return {"message": "Block Breaker API"}


@app.get("/health")
def health_check():
    return {"status": "ok"}
