import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long k = sc.nextLong();
        ArrayList<Integer> kids = new ArrayList<>();
        for (int i = 1; i <= n; i++) kids.add(i);
        long p = 0;                                     // index of the front of the queue
        StringBuilder sb = new StringBuilder();
        while (kids.size() > 1) {
            p = (p + k - 1) % kids.size();              // k-1 passes move the front k-1 places
            if (sb.length() > 0) sb.append(' ');
            sb.append(kids.remove((int) p));            // the next child is now at p
            if (p == kids.size()) p = 0;
        }
        sb.append('\n').append(kids.get(0));
        System.out.println(sb);
    }
}
