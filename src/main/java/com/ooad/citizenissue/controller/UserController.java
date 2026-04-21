package com.ooad.citizenissue.controller;

import com.ooad.citizenissue.model.Role;
import com.ooad.citizenissue.model.User;
import com.ooad.citizenissue.repository.RoleRepository;
import com.ooad.citizenissue.repository.UserRepository;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public UserController(UserRepository userRepository, RoleRepository roleRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
    }

    @GetMapping("/department-heads")
    public ResponseEntity<List<UserDTO>> getDepartmentHeads() {
        // Find the DEPARTMENT_HEAD role
        Role departmentHeadRole = roleRepository.findByRoleName("DEPARTMENT_HEAD")
                .orElseThrow(() -> new RuntimeException("DEPARTMENT_HEAD role not found"));

        List<User> departmentHeads = userRepository.findByRole(departmentHeadRole);

        List<UserDTO> dtos = departmentHeads
                .stream()
                .map(user -> new UserDTO(user.getUserId(), user.getFullName(), user.getEmail()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/field-officers")
    public ResponseEntity<List<UserDTO>> getFieldOfficers() {
        // Find the FIELD_OFFICER role
        Role fieldOfficerRole = roleRepository.findByRoleName("FIELD_OFFICER")
                .orElseThrow(() -> new RuntimeException("FIELD_OFFICER role not found"));

        List<User> fieldOfficers = userRepository.findByRole(fieldOfficerRole);

        List<UserDTO> dtos = fieldOfficers
                .stream()
                .map(user -> new UserDTO(user.getUserId(), user.getFullName(), user.getEmail()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/contractors")
    public ResponseEntity<List<UserDTO>> getContractors() {
        Role contractorRole = roleRepository.findByRoleName("CONTRACTOR")
                .orElseThrow(() -> new RuntimeException("CONTRACTOR role not found"));

        List<User> contractors = userRepository.findByRole(contractorRole);

        List<UserDTO> dtos = contractors
                .stream()
                .map(user -> new UserDTO(user.getUserId(), user.getFullName(), user.getEmail()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    /**
     * DTO for User response
     */
    public static class UserDTO {
        public Long userId;
        public String fullName;
        public String email;

        public UserDTO(Long userId, String fullName, String email) {
            this.userId = userId;
            this.fullName = fullName;
            this.email = email;
        }
    }
}
