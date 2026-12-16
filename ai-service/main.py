from fastapi import FastAPI
from routes.ai_routes import router

app = FastAPI()

# include routes
app.include_router(router, prefix="/ai")

# root route (taaki 404 na aaye)
@app.get("/")
def home():
    return {"message": "AI Service Running 🚀"}