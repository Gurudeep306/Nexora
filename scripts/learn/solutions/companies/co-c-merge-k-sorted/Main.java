import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int k = Integer.parseInt(br.readLine().trim());
        long[][] L = new long[k][];
        for (int i = 0; i < k; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int m = Integer.parseInt(st.nextToken());
            L[i] = new long[m];
            for (int j = 0; j < m; j++) L[i][j] = Long.parseLong(st.nextToken());
        }
        int[] pos = new int[k];
        PriorityQueue<Integer> h = new PriorityQueue<>((x, y) -> Long.compare(L[x][pos[x]], L[y][pos[y]]));   // lists by head
        for (int i = 0; i < k; i++) h.add(i);
        StringBuilder sb = new StringBuilder();
        while (!h.isEmpty()) {
            int i = h.poll();                                    // the list with the smallest head
            if (sb.length() > 0) sb.append(' ');
            sb.append(L[i][pos[i]]);
            if (++pos[i] < L[i].length) h.add(i);                // back in with its next value
        }
        System.out.println(sb);
    }
}
