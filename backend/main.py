from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.idea_routes import router

app = FastAPI(title="BuildGenie API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

@app.get("/")
def root():
    return {"status": "BuildGenie API is running 🚀", "version": "1.0"}