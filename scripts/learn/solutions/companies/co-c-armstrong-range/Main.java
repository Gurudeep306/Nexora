import java.util.*;

public class Main {
    static boolean armstrong(long n) {
        int k = 0;
        for (long m = n; m > 0; m /= 10) k++;
        long sum = 0;
        for (long m = n; m > 0; m /= 10) {
            long d = m % 10, p = 1;
            for (int i = 0; i < k; i++) p *= d;
            sum += p;
        }
        return sum == n;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        StringBuilder sb = new StringBuilder();
        for (long x = a; x <= b; x++) if (armstrong(x)) sb.append(sb.length() > 0 ? " " : "").append(x);
        System.out.println(sb.length() > 0 ? sb.toString() : "-1");
    }
}
