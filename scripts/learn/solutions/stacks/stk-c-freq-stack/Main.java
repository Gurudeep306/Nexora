import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<Long, Integer> freq = new HashMap<>();
        ArrayList<ArrayDeque<Long>> group = new ArrayList<>();
        group.add(new ArrayDeque<>());
        int maxf = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            if (tk.nextToken().equals("push")) {
                long x = Long.parseLong(tk.nextToken());
                int f = freq.merge(x, 1, Integer::sum);
                if (f == group.size()) group.add(new ArrayDeque<>());
                group.get(f).push(x);
                maxf = Math.max(maxf, f);
            } else if (maxf == 0) {
                sb.append("EMPTY\n");
            } else {
                long x = group.get(maxf).pop();
                freq.merge(x, -1, Integer::sum);
                if (group.get(maxf).isEmpty()) maxf--;
                sb.append(x).append('\n');
            }
        }
        System.out.print(sb);
    }
}
