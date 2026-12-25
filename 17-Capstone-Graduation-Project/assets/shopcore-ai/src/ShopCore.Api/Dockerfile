# Build from the repository root:  docker build -f src/ShopCore.Api/Dockerfile .
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /repo
# Only the project files first. While they do not change, Docker reuses the slow "restore" layer.
COPY Directory.Build.props Directory.Packages.props ./
COPY src/ShopCore.Domain/*.csproj src/ShopCore.Domain/
COPY src/ShopCore.Application/*.csproj src/ShopCore.Application/
COPY src/ShopCore.Infrastructure/*.csproj src/ShopCore.Infrastructure/
COPY src/ShopCore.Api/*.csproj src/ShopCore.Api/
RUN dotnet restore src/ShopCore.Api/ShopCore.Api.csproj
COPY src/ShopCore.Domain/ src/ShopCore.Domain/
COPY src/ShopCore.Application/ src/ShopCore.Application/
COPY src/ShopCore.Infrastructure/ src/ShopCore.Infrastructure/
COPY src/ShopCore.Api/ src/ShopCore.Api/
RUN dotnet publish src/ShopCore.Api/ShopCore.Api.csproj -c Release -o /out --no-restore

# The final image has no compiler and no source code, and it does not run as root.
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "ShopCore.Api.dll"]
