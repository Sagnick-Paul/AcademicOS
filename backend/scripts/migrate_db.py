import asyncio
import logging
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def migrate():
    engine = create_async_engine(settings.DATABASE_URL)
    async_session = sessionmaker(
        engine, expire_on_commit=False, class_=AsyncSession
    )

    async with async_session() as session:
        try:
            # Check if token_version exists
            result = await session.execute(
                text("SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='token_version'")
            )
            if not result.scalar():
                logger.info("Adding missing 'token_version' column to 'users' table...")
                await session.execute(
                    text("ALTER TABLE users ADD COLUMN token_version INTEGER DEFAULT 1 NOT NULL")
                )
                await session.commit()
                logger.info("Successfully added 'token_version' column.")
            else:
                logger.info("'token_version' column already exists. No migration needed.")
        except Exception as e:
            logger.error(f"Migration failed: {e}")
            await session.rollback()
        finally:
            await session.close()

    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(migrate())
