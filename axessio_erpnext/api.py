import frappe

@frappe.whitelist(allow_guest=True)
def get_published_help_articles_and_categories():
    help_articles = frappe.get_list(
        "Help Article",
        filters={"published": 1},
        fields=["title", "route", "category", "level", "content", "creation"],
        order_by="modified desc",
    )

    categories = frappe.get_list(
        "Help Category",
        filters={"published": 1},
        fields=["category_name", "help_articles"],
        order_by="modified desc",
    )

    return {"help_articles": help_articles, "help_categories": categories}


def add_custom_boot_data(boot):
    """
    This function adds custom data to frappe.boot for all sessions.
    """

    lang = frappe.get_doc("User", frappe.session.user).language
    boot["language"] = lang
