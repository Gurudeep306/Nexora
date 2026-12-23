import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long M = 1000000007L;
        int n = new Scanner(System.in).nextInt();
        long a = 0, b = 1;                  // F(k), F(k + 1)
        for (int i = 0; i < n; i++) { long c = (a + b) % M; a = b; b = c; }
        System.out.println(a);
    }
}
