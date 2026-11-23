package br.edu.fatec.inclusilink;

import jakarta.annotation.PostConstruct;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class InclusilinkApplication {

	@PostConstruct
	public void init() {
		// Define o fuso horário padrão da JVM como UTC
		TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
	}

	public static void main(String[] args) {
		SpringApplication.run(InclusilinkApplication.class, args);
	}

}
