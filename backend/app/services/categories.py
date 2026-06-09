from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.user import User

DEFAULT_CATEGORIES: list[tuple[str, list[str]]] = [
    ("Food", ["Restaurant", "Groceries"]),
    ("Transport", ["Taxi", "Public transit", "Fuel"]),
    ("Housing", ["Rent", "Utilities"]),
    ("Shopping", ["Clothing", "Electronics"]),
    ("Health", ["Medical", "Fitness"]),
    ("Entertainment", ["Movies", "Games"]),
    ("Savings", []),
    ("Salary", []),
    ("Freelance", []),
    ("Other income", []),
    ("Other expense", []),
]


def seed_default_categories(db: Session, user: User) -> None:
    existing = db.query(Category).filter(Category.user_id == user.id).count()
    if existing:
        return

    for parent_name, children in DEFAULT_CATEGORIES:
        parent = Category(user_id=user.id, name=parent_name)
        db.add(parent)
        db.flush()
        for child_name in children:
            db.add(Category(user_id=user.id, name=child_name, parent_id=parent.id))

    db.commit()
