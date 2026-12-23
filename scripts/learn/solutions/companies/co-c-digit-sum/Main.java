import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int sum = 0;
        while (n > 0) { sum += n % 10; n /= 10; }   // take the last digit, drop it
        System.out.println(sum);
    }
}
