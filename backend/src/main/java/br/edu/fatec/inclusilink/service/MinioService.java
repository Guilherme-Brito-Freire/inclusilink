package br.edu.fatec.inclusilink.service;

import io.minio.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.InputStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class MinioService {

    private final MinioClient minioClient;

    @Value("${minio.bucket-name}")
    private String bucketName;

    public void ensureBucketExists() {
        try {
            boolean found = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucketName).build());
            if (!found) {
                minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucketName).build());
                log.info("Bucket MinIO criado com sucesso: {}", bucketName);
            }
        } catch (Exception e) {
            log.warn("Aviso ao verificar/criar bucket MinIO: {}", e.getMessage());
        }
    }

    public void upload(String objectName, InputStream inputStream, String contentType, long size) {
        try {
            ensureBucketExists();
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectName)
                            .stream(inputStream, size, -1)
                            .contentType(contentType)
                            .build()
            );
            log.info("Arquivo enviado ao MinIO com sucesso: {}", objectName);
        } catch (Exception e) {
            log.error("Erro ao enviar arquivo para o MinIO: {}", e.getMessage(), e);
            throw new RuntimeException("Falha ao salvar arquivo no armazenamento MinIO: " + e.getMessage(), e);
        }
    }

    public InputStream getObject(String objectName) {
        try {
            return minioClient.getObject(
                    GetObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectName)
                            .build()
            );
        } catch (Exception e) {
            log.error("Erro ao buscar arquivo no MinIO: {}", e.getMessage());
            throw new RuntimeException("Arquivo não encontrado no MinIO: " + objectName, e);
        }
    }

    public void removeObject(String objectName) {
        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectName)
                            .build()
            );
            log.info("Arquivo removido do MinIO com sucesso: {}", objectName);
        } catch (Exception e) {
            log.warn("Erro ao remover arquivo do MinIO: {}", e.getMessage());
        }
    }
}
