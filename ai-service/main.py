from fastapi import FastAPI
from routes.ai_routes import router

app = FastAPI()

# include routes
app.include_router(router, prefix="/ai")

# root & health routes (GET + HEAD for UptimeRobot / health checks)
@app.api_route("/", methods=["GET", "HEAD"])
def home():
    return {"message": "AI Service Running 🚀"}

@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    return {"status": "ok"}