"""create app_logs table

Revision ID: 9a1b2c3d4e5f
Revises: 703e8eb05d44
Create Date: 2026-12-02 21:36:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "9a1b2c3d4e5f"
down_revision: Union[str, Sequence[str], None] = "703e8eb05d44"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "app_logs",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("level", sa.String(length=20), nullable=False),
        sa.Column("logger", sa.String(length=100), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("size_bytes", sa.Integer(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("(CURRENT_TIMESTAMP)"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_app_logs_created_at"), "app_logs", ["created_at"], unique=False)
    op.create_index(op.f("ix_app_logs_level"), "app_logs", ["level"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_app_logs_level"), table_name="app_logs")
    op.drop_index(op.f("ix_app_logs_created_at"), table_name="app_logs")
    op.drop_table("app_logs")
