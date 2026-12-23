import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        boolean prime = n >= 2 && (n == 2 || n % 2 != 0);
        for (long d = 3; prime && d * d <= n; d += 2)   // a factor <= sqrt(n) exists if n is composite
            if (n % d == 0) prime = false;
        System.out.println(prime ? "YES" : "NO");
    }
}
