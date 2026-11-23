package br.edu.fatec.inclusilink.config;

import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.core.JacksonException;
import tools.jackson.core.JsonGenerator;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.ValueDeserializer;
import tools.jackson.databind.ValueSerializer;
import tools.jackson.databind.module.SimpleModule;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.TimeZone;

@Configuration
public class JacksonConfig {

    /**
     * Customizador Jackson 3 (Spring Boot 4) que padroniza o fuso horário em UTC.
     * Na serialização de LocalDateTime, formata em ISO-8601 com sufixo 'Z'.
     * Na deserialização, converte qualquer fuso/offset recebido para LocalDateTime UTC.
     */
    @Bean
    public JsonMapperBuilderCustomizer jsonMapperCustomizer() {
        return builder -> {
            builder.defaultTimeZone(TimeZone.getTimeZone("UTC"));

            SimpleModule module = new SimpleModule("UtcLocalDateTimeModule");

            module.addSerializer(LocalDateTime.class, new ValueSerializer<LocalDateTime>() {
                @Override
                public void serialize(LocalDateTime value, JsonGenerator gen, SerializationContext ctxt) throws JacksonException {
                    if (value == null) {
                        gen.writeNull();
                    } else {
                        gen.writeString(value.atZone(ZoneOffset.UTC).format(DateTimeFormatter.ISO_INSTANT));
                    }
                }
            });

            module.addDeserializer(LocalDateTime.class, new ValueDeserializer<LocalDateTime>() {
                @Override
                public LocalDateTime deserialize(JsonParser p, DeserializationContext ctxt) throws JacksonException {
                    String text = p.getString();
                    if (text == null || text.isBlank()) {
                        return null;
                    }
                    try {
                        if (text.endsWith("Z") || text.matches(".*[+-]\\d{2}(:?\\d{2})?$")) {
                            Instant instant = Instant.parse(text);
                            return LocalDateTime.ofInstant(instant, ZoneOffset.UTC);
                        }
                        return LocalDateTime.parse(text);
                    } catch (Exception e) {
                        return LocalDateTime.parse(text);
                    }
                }
            });

            builder.addModule(module);
        };
    }
}
