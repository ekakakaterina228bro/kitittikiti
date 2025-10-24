from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api import tickets_router
from src.api.users import init_test_users
from src.database import init_database

# инициализируем базу данных
init_database()
init_test_users()

app = FastAPI()

# настройка CORS чтобы фронтенд мог обращаться к API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tickets_router)

@app.get("/")
async def root():
    return {"message": "API работает"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
