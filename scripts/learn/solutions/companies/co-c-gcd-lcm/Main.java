import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        long x = a, y = b;
        while (y != 0) { long t = x % y; x = y; y = t; }   // gcd(x, y) = gcd(y, x mod y)
        System.out.println(x + " " + (a / x * b));         // divide first: no overflow
    }
}
