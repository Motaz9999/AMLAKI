# ASP.NET Core 8 Web API (Application Tier)
# Uncomment and adjust once Amlaki.sln and .csproj files are initialized.
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
# COPY Amlaki.sln ./
# COPY src/ ./src/
# RUN dotnet restore && dotnet publish src/Amlaki.Api/Amlaki.Api.csproj -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
RUN mkdir -p /app/uploads
# COPY --from=build /app/publish .
EXPOSE 5000
# ENTRYPOINT ["dotnet", "Amlaki.Api.dll"]

