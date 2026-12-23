import java.util.*;

public class Main {
    static long fact(int n) {
        if (n <= 1) return 1;          // base case
        return n * fact(n - 1);        // trust the smaller call
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        System.out.println(fact(in.nextInt()));
    }
}
