import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        ArrayDeque<String> q = new ArrayDeque<>();
        q.addLast("1");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            String x = q.pollFirst();
            if (i > 0) sb.append(' ');
            sb.append(x);
            q.addLast(x + "0");          // its two children wait at the back
            q.addLast(x + "1");
        }
        System.out.println(sb);
    }
}
