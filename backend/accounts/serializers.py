from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    business_name = serializers.CharField(source="business.name", read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "role", "phone", "avatar", "business", "business_name",
            "is_active", "date_joined",
        ]
        read_only_fields = ["id", "business", "date_joined"]


class UserCreateSerializer(serializers.ModelSerializer):
    """Used by an owner/admin to invite a new staff member into their business."""

    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role", "phone", "password"]

    def create(self, validated_data):
        password = validated_data.pop("password")
        request = self.context["request"]
        user = User(**validated_data, business=request.user.business)
        user.set_password(password)
        user.save()
        return user


class BusinessTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds business + role info directly into the JWT payload."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["business_id"] = str(user.business_id) if user.business_id else None
        token["business_name"] = user.business.name if user.business else None
        return token
