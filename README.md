# PDF Digital Signature Service

A Spring Boot application for digitally signing PDF documents using iText API.

## Prerequisites

- Java 17 or higher
- Maven 3.6 or higher

## Setup

### 1. Generate Keystore

Before running the application, you need to generate a self-signed certificate keystore:

```bash
# Run the provided batch script
generate-keystore.bat
```

This will create a `keystore.p12` file in `src/main/resources/` with:
- **Password**: password
- **Alias**: pdfsigner

### 2. Build the Project

```bash
mvn clean install
```

### 3. Run the Application

```bash
mvn spring-boot:run
```

The application will start on `http://localhost:8080`

## API Endpoints

### 1. Health Check
```
GET http://localhost:8080/api/pdf/health
```

### 2. Sign PDF
```
POST http://localhost:8080/api/pdf/sign
Content-Type: multipart/form-data

Form Data:
- file: [PDF file to sign]
```

## Testing with Postman

1. **Health Check**:
   - Method: GET
   - URL: `http://localhost:8080/api/pdf/health`
   - Expected Response: `{"status": "UP", "service": "PDF Digital Signature Service"}`

2. **Sign PDF**:
   - Method: POST
   - URL: `http://localhost:8080/api/pdf/sign`
   - Body: form-data
   - Key: `file` (type: File)
   - Value: Select a PDF file
   - Expected Response: Signed PDF file download

## Project Structure

```
d:\Digi\
├── src\
│   └── main\
│       ├── java\
│       │   └── com\
│       │       └── digi\
│       │           ├── PdfSignatureApplication.java
│       │           ├── controller\
│       │           │   └── PdfSignatureController.java
│       │           └── service\
│       │               └── PdfSignatureService.java
│       └── resources\
│           ├── application.properties
│           └── keystore.p12 (generated)
├── pom.xml
├── generate-keystore.bat
└── README.md
```

## Technical Details

- **Framework**: Spring Boot 3.2.1
- **Java Version**: 17
- **iText Version**: 5.5.13.3
- **Digital Signature Standard**: CMS (CryptoStandard)
- **Hash Algorithm**: SHA-256
- **Key Algorithm**: RSA 2048-bit

## Notes

- The signature will be embedded in the PDF as a digital signature
- The signed PDF can be verified using Adobe Reader or other PDF viewers
- For production use, replace the self-signed certificate with a certificate from a trusted CA
- Maximum file upload size is set to 10MB (configurable in application.properties)
