package com.example.admin.dto.task;

import java.time.LocalDate;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskCreateRequest {
	@NotBlank(message = "タイトルを記入してください")
	@Size(max = 100, message = "タイトルは100文字以内で入力してください")
	private String title;
	
	@FutureOrPresent(message = "開始日は今日以降を入力してください")
	@JsonFormat(pattern = "yyyy-MM-dd")
	@NotNull(message = "開始日を記入してください")
	private LocalDate startDate;
	
	@FutureOrPresent(message = "終了日は今日以降を入力してください")
	@JsonFormat(pattern = "yyyy-MM-dd")
	@NotNull(message = "終了日を記入してください")
	private LocalDate endDate;
	
	@Min(value = 1, message = "優先度は1～3で入力してください")
	@Max(value = 3, message = "優先度は1～3で入力してください")
	@NotNull(message = "優先度を記入してください")
	private Integer priority;
	
	
	private Boolean isFinished;
	
	@NotNull
	private Long taskCategoryId;
}
