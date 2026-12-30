package com.library.book;

import com.library.common.dto.Dtos.BookDto;
import com.library.common.dto.Dtos.CategoryDto;
import com.library.common.dto.Requests.BookRequest;
import com.library.common.dto.Requests.CategoryRequest;
import com.library.common.entity.Book;
import com.library.common.entity.Category;
import com.library.common.entity.IssueStatus;
import com.library.common.entity.ReservationStatus;
import com.library.common.exception.ApiException;
import com.library.common.repository.BookRepository;
import com.library.common.repository.CategoryRepository;
import com.library.common.repository.IssueRepository;
import com.library.common.repository.ReservationRepository;
import com.library.common.security.CurrentUser;
import com.library.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BookController {

    private final BookRepository books;
    private final CategoryRepository categories;
    private final IssueRepository issues;
    private final ReservationRepository reservations;

    public BookController(BookRepository books, CategoryRepository categories,
                          IssueRepository issues, ReservationRepository reservations) {
        this.books = books;
        this.categories = categories;
        this.issues = issues;
        this.reservations = reservations;
    }

    // ---- Books ----
    @GetMapping("/books")
    public ApiResponse<List<BookDto>> listBooks(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(name = "category_id", required = false) Long categoryId,
            @RequestParam(required = false) Boolean available) {
        boolean availableOnly = Boolean.TRUE.equals(available);
        return ApiResponse.ok(books.search(search.trim(), categoryId, availableOnly)
                .stream().map(BookDto::from).toList());
    }

    @GetMapping("/books/{id}")
    public ApiResponse<BookDto> getBook(@PathVariable Long id) {
        return ApiResponse.ok(BookDto.from(findBook(id)));
    }

    @PostMapping("/books")
    public ResponseEntity<ApiResponse<BookDto>> createBook(@Valid @RequestBody BookRequest req) {
        CurrentUser.requireAdmin();
        if (books.existsByIsbn(req.isbn().trim())) {
            throw ApiException.conflict("A book with this ISBN already exists");
        }
        Book book = new Book();
        apply(book, req);
        int total = req.totalCopies() != null ? req.totalCopies() : 1;
        book.setTotalCopies(total);
        book.setAvailableCopies(total);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(BookDto.from(books.save(book)), "Book added"));
    }

    @PutMapping("/books/{id}")
    public ApiResponse<BookDto> updateBook(@PathVariable Long id, @Valid @RequestBody BookRequest req) {
        CurrentUser.requireAdmin();
        Book book = findBook(id);
        books.findByIsbn(req.isbn().trim())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> { throw ApiException.conflict("A book with this ISBN already exists"); });
        int issued = book.getTotalCopies() - book.getAvailableCopies();
        int newTotal = req.totalCopies() != null ? req.totalCopies() : book.getTotalCopies();
        if (newTotal < issued) {
            throw ApiException.badRequest("Total copies cannot be less than the " + issued + " copies currently issued");
        }
        apply(book, req);
        book.setTotalCopies(newTotal);
        book.setAvailableCopies(newTotal - issued);
        return ApiResponse.ok(BookDto.from(books.save(book)), "Book updated");
    }

    @DeleteMapping("/books/{id}")
    public ApiResponse<Object> deleteBook(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Book book = findBook(id);
        if (issues.countByBookIdAndStatus(id, IssueStatus.ISSUED) > 0) {
            throw ApiException.conflict("Cannot delete: copies of this book are currently issued");
        }
        if (reservations.countByBookIdAndStatusIn(id,
                List.of(ReservationStatus.PENDING, ReservationStatus.APPROVED)) > 0) {
            throw ApiException.conflict("Cannot delete: this book has active reservations");
        }
        books.delete(book);
        return ApiResponse.ok(null, "Book deleted");
    }

    // ---- Categories ----
    @GetMapping("/categories")
    public ApiResponse<List<CategoryDto>> listCategories() {
        return ApiResponse.ok(categories.findAllByOrderByNameAsc().stream().map(CategoryDto::from).toList());
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<CategoryDto>> createCategory(@Valid @RequestBody CategoryRequest req) {
        CurrentUser.requireAdmin();
        if (categories.existsByNameIgnoreCase(req.name().trim())) {
            throw ApiException.conflict("A category with this name already exists");
        }
        Category category = new Category();
        category.setName(req.name().trim());
        category.setDescription(req.description());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(CategoryDto.from(categories.save(category)), "Category added"));
    }

    @PutMapping("/categories/{id}")
    public ApiResponse<CategoryDto> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        CurrentUser.requireAdmin();
        Category category = findCategory(id);
        categories.findByNameIgnoreCase(req.name().trim())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> { throw ApiException.conflict("A category with this name already exists"); });
        category.setName(req.name().trim());
        category.setDescription(req.description());
        return ApiResponse.ok(CategoryDto.from(categories.save(category)), "Category updated");
    }

    @DeleteMapping("/categories/{id}")
    public ApiResponse<Object> deleteCategory(@PathVariable Long id) {
        CurrentUser.requireAdmin();
        Category category = findCategory(id);
        if (books.countByCategoryId(id) > 0) {
            throw ApiException.conflict("Cannot delete: books exist in this category");
        }
        categories.delete(category);
        return ApiResponse.ok(null, "Category deleted");
    }

    private void apply(Book book, BookRequest req) {
        book.setTitle(req.title().trim());
        book.setAuthor(req.author().trim());
        book.setIsbn(req.isbn().trim());
        book.setCategory(req.categoryId() != null ? findCategory(req.categoryId()) : null);
        book.setPublisher(req.publisher());
        book.setPublishedYear(req.publishedYear());
        book.setDescription(req.description());
        book.setCoverUrl(req.coverUrl());
        book.setShelfLocation(req.shelfLocation());
    }

    private Book findBook(Long id) {
        return books.findById(id).orElseThrow(() -> ApiException.notFound("Book not found"));
    }

    private Category findCategory(Long id) {
        return categories.findById(id).orElseThrow(() -> ApiException.notFound("Category not found"));
    }
}
