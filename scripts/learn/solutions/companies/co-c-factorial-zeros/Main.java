import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        long z = 0;
        while (n > 0) { n /= 5; z += n; }   // multiples of 5, of 25, of 125, ...
        System.out.println(z);
    }
}
