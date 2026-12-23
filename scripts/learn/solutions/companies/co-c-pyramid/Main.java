import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++)
            sb.append(" ".repeat(n - i)).append("*".repeat(2 * i - 1)).append('\n');   // n - i spaces, 2i - 1 stars
        System.out.print(sb);
    }
}
