package com.sgt.easycare.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class GroupCallRequestDTO {
    @NotEmpty
    @Size(min = 2, max = 5, message = "A live call needs 2 to 5 participants")
    private List<@NotBlank @Pattern(regexp = "^\\+[1-9]\\d{7,14}$",
            message = "Every participant phone must use international format, such as +14155552671") String> participantContacts;
}
