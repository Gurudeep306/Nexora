import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<Integer, Integer> mp = new HashMap<>(1 << 18);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            int k = Integer.parseInt(st.nextToken());
            if (op.equals("put")) mp.put(k, Integer.parseInt(st.nextToken()));
            else if (op.equals("get")) sb.append(mp.getOrDefault(k, -1)).append('\n');
            else mp.remove(k);
        }
        System.out.print(sb);
    }
}
