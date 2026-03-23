from pydantic import BaseModel
from dotenv import load_dotenv
import os

load_dotenv()


class Settings(BaseModel):
    api_key: str = os.getenv("API_KEY", "changeme")
    app_env: str = os.getenv("APP_ENV", "development")
    


settings = Settings()