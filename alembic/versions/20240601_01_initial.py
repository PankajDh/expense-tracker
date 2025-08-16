"""
Initial migration: create statements and transactions tables
"""
from alembic import op
import sqlalchemy as sa
import datetime

# revision identifiers, used by Alembic.
revision = '20240601_01_initial'
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    op.create_table(
        'statements',
        sa.Column('id', sa.Integer, primary_key=True, index=True),
        sa.Column('filename', sa.String, nullable=False),
        sa.Column('s3_url', sa.String, nullable=False),
        sa.Column('team', sa.String, nullable=False),
        sa.Column('uploaded_at', sa.DateTime, default=datetime.datetime.utcnow),
    )
    op.create_table(
        'transactions',
        sa.Column('id', sa.Integer, primary_key=True, index=True),
        sa.Column('statement_id', sa.Integer, sa.ForeignKey('statements.id')),
        sa.Column('date', sa.String, nullable=True),
        sa.Column('description', sa.String, nullable=True),
        sa.Column('merchant', sa.String, nullable=True),
        sa.Column('amount', sa.String, nullable=True),
        sa.Column('category', sa.String, nullable=True),
        sa.Column('transaction_type', sa.String, nullable=True),
    )

def downgrade():
    op.drop_table('transactions')
    op.drop_table('statements') 