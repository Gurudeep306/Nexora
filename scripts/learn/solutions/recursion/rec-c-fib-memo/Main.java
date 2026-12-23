import java.util.*;

public class Main {
    static long[] memo = new long[95];

    static long fib(int i) {
        if (i < 2) return i;
        if (memo[i] != -1) return memo[i];          // asked before: look it up
        return memo[i] = fib(i - 1) + fib(i - 2);   // first time: compute and keep
    }

    public static void main(String[] args) {
        Arrays.fill(memo, -1);
        System.out.println(fib(new Scanner(System.in).nextInt()));
    }
}
