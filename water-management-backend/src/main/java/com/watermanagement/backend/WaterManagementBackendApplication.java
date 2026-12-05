package com.watermanagement.backend;

import com.watermanagement.backend.entity.Community;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.CommunityRepository;
import com.watermanagement.backend.repository.ResidentRequestRepository;
import com.watermanagement.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class WaterManagementBackendApplication {

	public static void main(String[] args) {
		loadDotEnv();
		SpringApplication.run(WaterManagementBackendApplication.class, args);
	}

	private static void loadDotEnv() {
		java.io.File[] files = new java.io.File[]{
				new java.io.File(".env"),
				new java.io.File("../.env"),
				new java.io.File("water-management-backend/.env")
		};
		for (java.io.File envFile : files) {
			if (envFile.exists() && envFile.isFile()) {
				try (java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.FileReader(envFile))) {
					String line;
					while ((line = reader.readLine()) != null) {
						line = line.trim();
						if (line.isEmpty() || line.startsWith("#")) continue;
						int idx = line.indexOf('=');
						if (idx > 0) {
							String key = line.substring(0, idx).trim();
							String value = line.substring(idx + 1).trim();
							if (value.startsWith("\"") && value.endsWith("\"") && value.length() >= 2) {
								value = value.substring(1, value.length() - 1);
							}
							System.setProperty(key, value);
						}
					}
				} catch (Exception e) {
					System.err.println("Notice: Could not load .env file: " + e.getMessage());
				}
			}
		}
	}

	@Bean
	public CommandLineRunner dataFixRunner(
			UserRepository userRepository,
			CommunityRepository communityRepository,
			ResidentRequestRepository requestRepository) {
		return args -> {
			userRepository.findAll().stream()
					.filter((User u) -> u.getCommunityName() != null && u.getCommunityName().equalsIgnoreCase("A2"))
					.forEach((User u) -> {
						u.setTotalFlats(2);
						userRepository.save(u);
					});

			communityRepository.findAll().stream()
					.filter((Community c) -> c.getCommunityName() != null && c.getCommunityName().equalsIgnoreCase("A2"))
					.forEach((Community c) -> {
						c.setTotalFlats(2);
						communityRepository.save(c);
					});

			try {
				requestRepository.deleteById(23L);
			} catch (Exception ignored) {
			}
			try {
				requestRepository.deleteById(25L);
			} catch (Exception ignored) {
			}
		};
	}
}
