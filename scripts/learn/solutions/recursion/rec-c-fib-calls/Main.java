import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long[] f = new long[n + 2], c = new long[n + 2];
        f[0] = 0; f[1] = 1; c[0] = c[1] = 1;
        for (int i = 2; i <= n; i++) {
            f[i] = f[i - 1] + f[i - 2];
            c[i] = 1 + c[i - 1] + c[i - 2];   // this call + both subtrees
        }
        System.out.println(f[n] + " " + c[n]);
    }
}
