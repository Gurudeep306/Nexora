import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        StringBuilder out = new StringBuilder();
        while (n > 0) {
            n -= 1;
            out.append((char) ('A' + n % 26));
            n /= 26;
        }
        System.out.println(out.reverse());
    }
}
