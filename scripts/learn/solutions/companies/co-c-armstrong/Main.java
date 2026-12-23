import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int k = 0;
        for (long m = n; m > 0; m /= 10) k++;                  // digit count
        long sum = 0;
        for (long m = n; m > 0; m /= 10) {
            long d = m % 10, p = 1;
            for (int i = 0; i < k; i++) p *= d;                 // d^k with integers
            sum += p;
        }
        System.out.println(sum == n ? "YES" : "NO");
    }
}
