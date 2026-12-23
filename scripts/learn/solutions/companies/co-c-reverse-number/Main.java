import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long rev = 0;
        while (n > 0) { rev = rev * 10 + n % 10; n /= 10; }   // move the last digit onto rev
        System.out.println(rev);
    }
}
