from fastapi import FastAPI, HTTPException

app = FastAPI(title="Fiscal Malawi Risk Service", version="0.1.0")


@app.get("/health")
async def health():
    return {"status": "available", "scoring": "disabled", "model_version": None}


@app.post("/predict")
async def predict_transaction():
    raise HTTPException(
        status_code=503,
        detail="Risk scoring is disabled until a model is trained, independently validated, and approved.",
    )


if __name__ == "__main__":
    import os
    import uvicorn

    port = int(os.environ.get("PORT", 8001))
    uvicorn.run(app, host="0.0.0.0", port=port)
