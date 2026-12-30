package com.example.admin.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.admin.dto.task.TaskCreateRequest;
import com.example.admin.dto.task.TaskResponse;
import com.example.admin.dto.task.TaskUpdateRequest;
import com.example.admin.dto.taskcategory.TaskCategoryResponse;
import com.example.admin.repository.TaskCategoryRepository;
import com.example.admin.repository.TaskRepository;
import com.example.admin.repository.UserRepository;
import com.example.admin.repository.entity.Task;
import com.example.admin.repository.entity.TaskCategory;
import com.example.admin.repository.entity.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TaskService {
	private final TaskRepository taskRepository;
	private final UserRepository userRepository;
	private final TaskCategoryRepository taskCategoryRepository;
	
	private TaskResponse convertToResponse(Task task) {
		TaskResponse response = new TaskResponse();
		response.setId(task.getId());
		response.setTitle(task.getTitle());
		response.setStartDate(task.getStartDate());
		response.setEndDate(task.getEndDate());
		response.setPriority(task.getPriority());
		response.setIsFinished(task.getFinished());
		response.setTaskCategory(convertToResponse(task.getCategory()));
		return response;
	}
	
	private TaskCategoryResponse convertToResponse(TaskCategory category) {
	    TaskCategoryResponse response = new TaskCategoryResponse();
	    response.setId(category.getId());
	    response.setTitle(category.getTitle());
	    return response;
	}
	
	private void checkDateOrder(LocalDate startDate, LocalDate endDate) {
		if (endDate.isBefore(startDate)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "終了日は開始日以降を入力してください");
		}
	}
	
	public List<TaskResponse> findAllByCurrentUser() {
		Authentication authentication =
	            SecurityContextHolder.getContext().getAuthentication();
	    User user = (User) authentication.getPrincipal();
		return taskRepository.findByUser_IdAndDeletedFalse(user.getId()).stream()
				.map(this::convertToResponse)
				.toList();
	}
	
	public List<TaskResponse> findAllByTaskCategoryIdAndCurrentUser(Long taskCategoryId) {
		Authentication authentication =
	            SecurityContextHolder.getContext().getAuthentication();
	    User user = (User) authentication.getPrincipal();
	    Long userId = user.getId();
		List<Task> tasks = taskRepository.findByCategory_IdAndUser_IdAndDeletedFalse(taskCategoryId,userId);
		return tasks.stream()
				.map(this::convertToResponse)
				.toList();
	}
	
	public TaskResponse findByIdAndUser_IdAndDeletedFalse(Long id) {
		Authentication authentication =
	            SecurityContextHolder.getContext().getAuthentication();
	    User user = (User) authentication.getPrincipal();
	    Long userId = user.getId();
	    
		Task task = taskRepository.findByIdAndUser_IdAndDeletedFalse(id, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "タスクが存在しません"));
		return convertToResponse(task);
	}
	
	public TaskResponse create(TaskCreateRequest request) {
	    Authentication authentication =
	            SecurityContextHolder.getContext().getAuthentication();
	    User user = (User) authentication.getPrincipal();
	    Long userId = user.getId();
	    TaskCategory taskCategory = taskCategoryRepository
	            .findByIdAndUser_IdAndDeletedFalse(request.getTaskCategoryId(), userId)
	            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "カテゴリが存在しません"));
	    checkDateOrder(request.getStartDate(), request.getEndDate());
	    Task task = new Task();
	    task.setTitle(request.getTitle());
	    task.setStartDate(request.getStartDate());
	    task.setEndDate(request.getEndDate());
	    task.setPriority(request.getPriority());
	    task.setFinished(request.getIsFinished());
	    task.setUser(user);
	    task.setCategory(taskCategory);
	    taskRepository.save(task);
	    return convertToResponse(task);
	}
	
	public TaskResponse update(Long taskId, TaskUpdateRequest request) {
		 Authentication authentication =
		            SecurityContextHolder.getContext().getAuthentication();
		    User user = (User) authentication.getPrincipal();
		    Long userId = user.getId();
		Task task = taskRepository.findByIdAndUser_IdAndDeletedFalse (taskId, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "タスクが存在しません"));
		if(request.getTitle() != null) {
		    task.setTitle(request.getTitle());
		}
		if(request.getStartDate() != null) {
		    task.setStartDate(request.getStartDate());
		}
		if(request.getEndDate() != null) {
		    task.setEndDate(request.getEndDate());
		}
		if(request.getPriority() != null) {
		    task.setPriority(request.getPriority());
		}
		if(request.getIsFinished() != null) {
		    task.setFinished(request.getIsFinished());
		}
		checkDateOrder(task.getStartDate(), task.getEndDate());
		taskRepository.save(task);
		return convertToResponse(task);
		
	}
	
	public void delete(Long taskId) {
		 Authentication authentication =
		            SecurityContextHolder.getContext().getAuthentication();
		    User user = (User) authentication.getPrincipal();
		    Long userId = user.getId();
		Task task = taskRepository.findByIdAndUser_IdAndDeletedFalse (taskId, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "タスクが存在しません"));
		task.setDeleted(true);
		taskRepository.save(task);
	}
	
	public TaskResponse finishTask(Long taskId) {
		 Authentication authentication =
		            SecurityContextHolder.getContext().getAuthentication();
		    User user = (User) authentication.getPrincipal();
		    Long userId = user.getId();
		Task task = taskRepository.findByIdAndUser_IdAndDeletedFalse (taskId, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "タスクが存在しません"));
		task.setFinished(!task.getFinished());
		taskRepository.save(task);
		return convertToResponse(task);
	}
	
}
