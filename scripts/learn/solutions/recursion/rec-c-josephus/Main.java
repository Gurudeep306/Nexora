import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        long n = in.nextLong(), k = in.nextLong();
        long j = 0;                                         // J(1) = 0
        for (long m = 2; m <= n; m++) j = (j + k) % m;      // J(m) from J(m - 1), bottom-up
        System.out.println(j + 1);
    }
}
