FROM python:3.12-slim

WORKDIR /app

COPY project.zip .
RUN python -c "import zipfile; zipfile.ZipFile('project.zip').extractall('.')" && rm project.zip
RUN pip install --no-cache-dir -r requirements.txt

ENV PYTHONUNBUFFERED=1
ENV WEB_HOST=0.0.0.0
ENV WEB_PORT=8080

EXPOSE 8080

CMD ["python", "main.py"]
