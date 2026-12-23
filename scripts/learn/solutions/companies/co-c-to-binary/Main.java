import java.util.*;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        if (n == 0) { System.out.println("0"); return; }
        StringBuilder bits = new StringBuilder();
        while (n > 0) { bits.append(n % 2); n /= 2; }   // lowest bit first
        System.out.println(bits.reverse());
    }
}
