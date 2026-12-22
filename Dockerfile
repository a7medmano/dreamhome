# DreamHome API. Build context is the repository root.
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
COPY api/DreamHome.Api.csproj api/
RUN dotnet restore api/DreamHome.Api.csproj
COPY api/ api/
RUN dotnet publish api/DreamHome.Api.csproj -c Release -o /out --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=build /out .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "DreamHome.Api.dll"]
