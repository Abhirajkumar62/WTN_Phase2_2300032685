package com.library.auth;

import com.library.common.entity.Book;
import com.library.common.entity.Category;
import com.library.common.entity.Role;
import com.library.common.entity.User;
import com.library.common.repository.BookRepository;
import com.library.common.repository.CategoryRepository;
import com.library.common.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;

/** Idempotent seed data: categories, catalogue and demo accounts (runs in AuthService only). */
@Component
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categories;
    private final BookRepository books;
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(CategoryRepository categories, BookRepository books,
                      UserRepository users, PasswordEncoder passwordEncoder) {
        this.categories = categories;
        this.books = books;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Map<String, Category> cats = new LinkedHashMap<>();
        String[][] categoryData = {
                {"Programming", "Programming languages and software development"},
                {"Computer Science", "Core computer science concepts"},
                {"Database", "Database systems and SQL"},
                {"Networks", "Computer networks and communication"},
                {"Artificial Intelligence", "AI and machine learning"},
                {"Software Engineering", "Software design, testing and project management"},
        };
        for (String[] c : categoryData) {
            Category category = categories.findByNameIgnoreCase(c[0]).orElseGet(() -> {
                Category created = new Category();
                created.setName(c[0]);
                created.setDescription(c[1]);
                return categories.save(created);
            });
            cats.put(c[0], category);
        }

        // title, author, isbn, category, publisher, year, copies, description, shelf
        Object[][] bookData = {
                {"Java Programming", "Herbert Schildt", "9781260463422", "Programming", "McGraw Hill", 2022, 6, "Complete reference for Java programming, from fundamentals to advanced features.", "A1-01"},
                {"Head First Java", "Kathy Sierra, Bert Bates", "9781491910771", "Programming", "O'Reilly Media", 2022, 5, "A brain-friendly guide to learning Java and object-oriented programming.", "A1-02"},
                {"Effective Java", "Joshua Bloch", "9780134685991", "Programming", "Addison-Wesley", 2018, 4, "Best practices for writing robust, maintainable Java code.", "A1-03"},
                {"Python Crash Course", "Eric Matthes", "9781718502703", "Programming", "No Starch Press", 2023, 5, "A hands-on, project-based introduction to Python.", "A2-01"},
                {"Clean Code", "Robert C. Martin", "9780132350884", "Software Engineering", "Prentice Hall", 2008, 4, "A handbook of agile software craftsmanship.", "B1-01"},
                {"The Pragmatic Programmer", "David Thomas, Andrew Hunt", "9780135957059", "Software Engineering", "Addison-Wesley", 2019, 3, "Your journey to mastery as a software developer.", "B1-02"},
                {"Design Patterns", "Erich Gamma et al.", "9780201633610", "Software Engineering", "Addison-Wesley", 1994, 3, "Elements of reusable object-oriented software (Gang of Four).", "B1-03"},
                {"Introduction to Algorithms", "Thomas H. Cormen et al.", "9780262046305", "Computer Science", "MIT Press", 2022, 5, "The standard reference on algorithms and data structures (CLRS).", "C1-01"},
                {"Operating System Concepts", "Abraham Silberschatz et al.", "9781119800361", "Computer Science", "Wiley", 2021, 4, "Core concepts of modern operating systems.", "C1-02"},
                {"Database System Concepts", "Abraham Silberschatz et al.", "9780073523323", "Database", "McGraw Hill", 2019, 5, "Relational databases, SQL, transactions and design.", "D1-01"},
                {"Computer Networks", "Andrew S. Tanenbaum, David J. Wetherall", "9780132126953", "Networks", "Pearson", 2011, 4, "A tour of computer networking from physical layer to applications.", "E1-01"},
                {"Artificial Intelligence: A Modern Approach", "Stuart Russell, Peter Norvig", "9780134610993", "Artificial Intelligence", "Pearson", 2020, 4, "The leading textbook on artificial intelligence.", "F1-01"},
        };
        for (Object[] b : bookData) {
            String isbn = (String) b[2];
            if (books.existsByIsbn(isbn)) continue;
            Book book = new Book();
            book.setTitle((String) b[0]);
            book.setAuthor((String) b[1]);
            book.setIsbn(isbn);
            book.setCategory(cats.get((String) b[3]));
            book.setPublisher((String) b[4]);
            book.setPublishedYear((Integer) b[5]);
            book.setTotalCopies((Integer) b[6]);
            book.setAvailableCopies((Integer) b[6]);
            book.setDescription((String) b[7]);
            book.setShelfLocation((String) b[8]);
            books.save(book);
        }

        seedUser("Library Admin", "admin@library.com", "Admin@123", Role.ADMIN, "9999999999", "Library", "ADMIN001");
        seedUser("Demo Student", "student@library.com", "Student@123", Role.STUDENT, "9876543210", "Computer Science", "STU001");
        seedUser("Demo Faculty", "faculty@library.com", "Faculty@123", Role.FACULTY, "9876543211", "Computer Science", "FAC001");
        System.out.println("[auth-service] Seed data ready (categories, books, demo accounts)");
    }

    private void seedUser(String name, String email, String password, Role role,
                          String phone, String department, String memberId) {
        if (users.existsByEmailIgnoreCase(email)) return;
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setPhone(phone);
        user.setDepartment(department);
        user.setMemberId(memberId);
        user.setActive(true);
        users.save(user);
    }
}
