import frappe


def serialize_for_json(records):
    for r in records:
        for key, value in r.items():
            if hasattr(value, "isoformat"):
                r[key] = value.isoformat()
    return records


def get_context(context):
    help_articles = frappe.get_all(
        "Help Article",
        filters={"published": 1},
        fields=["title", "route", "category", "level", "creation"],
        order_by="modified desc",
    )

    categories = frappe.get_all(
        "Help Category",
        filters={"published": 1},
        fields=["category_name", "help_articles"],
        order_by="modified desc",
    )

    context.articles = serialize_for_json(help_articles)
    context.categories = serialize_for_json(categories)
