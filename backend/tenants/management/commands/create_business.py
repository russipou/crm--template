import getpass

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from tenants.models import Business

User = get_user_model()


class Command(BaseCommand):
    """
    Creates the one Business + its owner User for this deployment.

    Since each client gets their own dedicated hosting (their own Render
    service + Supabase database), there's no public "sign up" flow anymore
    — you (the person setting this up) run this once, right after the
    first deploy, to create the client's account.

    Usage (run on the client's Render Shell tab, or locally against their
    DATABASE_URL):

        python manage.py create_business \\
            --business-name "Green Leaf Catering" \\
            --industry catering \\
            --username owner \\
            --email owner@greenleaf.com \\
            --first-name Alex

    If you omit --password, you'll be prompted to type one in securely
    (it won't be echoed to the screen). If you omit any other flag, you'll
    be prompted for it interactively too — so you can just run
    `python manage.py create_business` with no arguments and answer the
    prompts.
    """

    help = "Create the business and its owner account for a new client deployment."

    INDUSTRY_CHOICES = [c[0] for c in Business.INDUSTRY_CHOICES]

    def add_arguments(self, parser):
        parser.add_argument("--business-name", default=None)
        parser.add_argument("--industry", default=None, choices=self.INDUSTRY_CHOICES + [None])
        parser.add_argument("--username", default=None)
        parser.add_argument("--email", default=None)
        parser.add_argument("--first-name", default="")
        parser.add_argument("--last-name", default="")
        parser.add_argument("--password", default=None)

    def handle(self, *args, **options):
        if Business.objects.exists():
            existing = ", ".join(Business.objects.values_list("name", flat=True))
            raise CommandError(
                f"A business already exists on this deployment ({existing}). "
                "Each client gets exactly one business per deployment — if you meant "
                "to add another staff member to it, use the app's Settings > Team "
                "page instead, logged in as an owner/admin."
            )

        business_name = options["business_name"] or input("Business name: ").strip()
        if not business_name:
            raise CommandError("Business name is required.")

        industry = options["industry"]
        if not industry:
            choices_str = ", ".join(self.INDUSTRY_CHOICES)
            industry = input(f"Industry [{choices_str}] (default 'general'): ").strip() or "general"
            if industry not in self.INDUSTRY_CHOICES:
                self.stdout.write(self.style.WARNING(f"Unrecognised industry '{industry}', using 'general'."))
                industry = "general"

        username = options["username"] or input("Owner username: ").strip()
        if not username:
            raise CommandError("Username is required.")
        if User.objects.filter(username=username).exists():
            raise CommandError(f"A user named '{username}' already exists.")

        email = options["email"] or input("Owner email: ").strip()

        password = options["password"]
        if not password:
            password = getpass.getpass("Owner password (min 8 characters, hidden as you type): ")
            confirm = getpass.getpass("Confirm password: ")
            if password != confirm:
                raise CommandError("Passwords did not match. Please run the command again.")
        if len(password) < 8:
            raise CommandError("Password must be at least 8 characters.")

        business = Business.objects.create(name=business_name, industry=industry)
        owner = User(
            username=username,
            email=email,
            first_name=options["first_name"],
            last_name=options["last_name"],
            business=business,
            role=User.ROLE_OWNER,
        )
        owner.set_password(password)
        owner.save()

        self.stdout.write(self.style.SUCCESS(
            f"\nCreated business '{business.name}' with owner account '{username}'.\n"
            f"Give the client these login details — they can add teammates themselves "
            f"afterwards from Settings > Team.\n"
        ))
